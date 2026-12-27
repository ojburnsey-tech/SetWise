import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getPaperFor } from "@/lib/queries";
import { getUnit } from "@/lib/curriculum";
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

export async function repeatChoices(id: string | undefined, userId: string, orgId?: string | null) {
  if (!id) return;
  if (typeof id !== "string" || !/^[\w-]{1,128}$/.test(id)) notFound();
  const { paper: original } = await getPaperFor(id, userId, orgId);
  const { subject, unit, level } = original.request;
  const usable = (original.status === "ready" && original.content) || (original.status === "failed" && original.userId === userId);
  if (!usable || getUnit(subject, unit)?.level !== level) notFound();
  return choicesFrom(original);
}
