import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { choicesFrom, type PaperChoices } from "./paper-choices";

export async function recentChoices(userId: string) {
  const subject = sql<string>`${paper.request} ->> 'subject'`;
  const level = sql<string>`${paper.request} ->> 'level'`;
  const rows = await db.selectDistinctOn([paper.classId, subject, level], {
    classId: paper.classId, request: paper.request, templateId: paper.templateId, title: paper.title, created: paper.createdAt,
  }).from(paper).where(and(
    eq(paper.userId, userId), eq(paper.status, "ready"), eq(paper.variant, "A"), isNull(paper.originShareId),
  )).orderBy(paper.classId, subject, level, desc(paper.createdAt), desc(paper.id));
  const recent: Record<string, PaperChoices> = {};
  for (const row of rows.sort((a,b) => b.created.getTime() - a.created.getTime())) {
    if (!row.classId && row.request.classId) continue;
    const saved = choicesFrom(row);
    const key = row.classId ?? saved.subjectLevel;
    recent[key] ??= saved;
  }
  return recent;
}
