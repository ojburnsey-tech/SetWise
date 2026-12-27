import "server-only";
import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { bankQuestion, paper } from "@/lib/db/app-schema";
import { partTotal } from "@/lib/papers/types";
import { compile, digest, paperFields, questionTopics, recordId, selectedSnapshots, selection, snapshotOf, storePaper, StudioError, writeOnce } from "./papers";
import type { BankItem } from "./types";

export { searchBank } from "./types";

export function parseTags(raw: string) {
  const labels = z.string().max(350).parse(raw).split(",").map(x => x.trim().replace(/\s+/g, " ")).filter(Boolean);
  const seen = new Set<string>();
  const tags = labels.filter(tag => {
    const lower = tag.toLowerCase();
    if (seen.has(lower)) return false;
    seen.add(lower);
    return true;
  });
  if (tags.length > 8 || tags.some(tag => tag.length > 40 || !/^[\p{L}\p{M}\d &'’/-]+$/u.test(tag))) {
    throw new StudioError("Use up to eight short tags, separated by commas. Leave out personal details.");
  }
  return tags;
}

export async function saveQuestions(userId: string, paperId: string, numbers: number[], raw: string, expected?: string) {
  recordId.parse(paperId);
  z.array(z.number().int().positive()).min(1).max(20).refine(ns => new Set(ns).size === ns.length).parse(numbers);
  const tags = parseTags(raw);
  return db.transaction(async tx => {
    const [row] = await tx.select().from(paper).where(and(eq(paper.id, paperId), eq(paper.userId, userId), eq(paper.status, "ready"))).for("share");
    if (!row?.content || (expected && digest(row.content) !== expected)) throw new StudioError("The paper has changed or is unavailable. Reopen it first.");
    const values = numbers.map(number => {
      const found = snapshotOf(row, number);
      const { sharedFrom, ...question } = found.question;
      const snapshot = { ...found, question };
      const fingerprint = digest(snapshot);
      return { userId, tags, snapshot, fingerprint, originShareId: sharedFrom ?? row.originShareId };
    }).sort((a,b) => a.fingerprint.localeCompare(b.fingerprint));
    for (const value of values) {
      const insert = tx.insert(bankQuestion).values(value);
      if (tags.length) await insert.onConflictDoUpdate({ target: [bankQuestion.userId, bankQuestion.fingerprint], set: { tags } });
      else await insert.onConflictDoNothing();
    }
    return values.length;
  });
}

export async function changeTags(userId: string, id: string, raw: string) {
  recordId.parse(id);
  const updated = await db.update(bankQuestion).set({ tags: parseTags(raw) }).where(and(eq(bankQuestion.userId, userId),eq(bankQuestion.id,id))).returning({ id: bankQuestion.id });
  if (!updated.length) throw new StudioError("That question is unavailable.");
}

export async function forgetQuestion(userId: string, id: string) {
  recordId.parse(id);
  const removed = await db.delete(bankQuestion).where(and(eq(bankQuestion.userId, userId), eq(bankQuestion.id, id))).returning({ id: bankQuestion.id });
  if (!removed.length) throw new StudioError("That question is unavailable.");
}

export async function bankList(userId: string, unit?: Pick<BankItem, "subject" | "unit" | "level" | "board">): Promise<BankItem[]> {
  const rows = await db.select().from(bankQuestion).where(and(
    eq(bankQuestion.userId, userId),
    unit && sql`${bankQuestion.snapshot} @> ${JSON.stringify({ subject: unit.subject, unit: unit.unit, level: unit.level, board: unit.board })}::jsonb`,
  )).orderBy(desc(bankQuestion.createdAt), bankQuestion.id);
  return rows.map(({ id, tags, snapshot, originShareId }) => {
    const { question: q, source, earlier, ...unit } = snapshot;
    return { ...unit, id, tags, received: Boolean(originShareId), number: q.number, texts: [q.stem, ...q.parts.map(p => p.label + " " + p.text)].filter((s): s is string => Boolean(s)),
      topics: questionTopics(q), marks: partTotal(q), context: [...(earlier ?? []), source].map(s => s?.title).filter(Boolean).join(", ") };
  });
}

const submission = paperFields.extend({ ids: selection });

export async function buildFromBank(userId: string, input: z.infer<typeof submission>) {
  const data = submission.parse(input);
  return writeOnce(userId, data.token, data, async tx => {
    const draft = compile(await selectedSnapshots(tx, userId, data.ids), data.title, data.minutes);
    const [received] = await tx.select({ id: bankQuestion.originShareId }).from(bankQuestion)
      .where(and(eq(bankQuestion.userId, userId), inArray(bankQuestion.id, data.ids), isNotNull(bankQuestion.originShareId))).limit(1);
    return storePaper(tx, userId, draft, data.classId, "Built from saved questions", received?.id);
  });
}
