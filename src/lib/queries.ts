import "server-only";
import { and, desc, eq, ilike, isNotNull, isNull, or, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { branding, departmentSettings, paper, schoolClass, template } from "@/lib/db/app-schema";
import { MINIMAL, builtInTemplate, normaliseTemplate, type TemplateStyle } from "@/lib/templates";

export async function listClasses(userId: string) {
  return db
    .select()
    .from(schoolClass)
    .where(and(eq(schoolClass.userId, userId), isNull(schoolClass.archivedAt)))
    .orderBy(schoolClass.name);
}

export async function listArchivedClasses(userId: string) {
  return db
    .select()
    .from(schoolClass)
    .where(and(eq(schoolClass.userId, userId), isNotNull(schoolClass.archivedAt)))
    .orderBy(desc(schoolClass.archivedAt));
}

export async function getClass(id: string, userId: string) {
  const row = (await db.select().from(schoolClass).where(and(eq(schoolClass.id, id), eq(schoolClass.userId, userId))).limit(1))[0];
  if (!row) notFound();
  return row;
}

export async function recentPapers(userId: string, limit = 5) {
  return db
    .select({ id: paper.id, title: paper.title, kind: paper.kind, status: paper.status, request: paper.request, createdAt: paper.createdAt, variant: paper.variant })
    .from(paper)
    .where(eq(paper.userId, userId))
    .orderBy(desc(paper.createdAt))
    .limit(limit);
}

export async function papersForClass(classId: string, userId: string) {
  return db
    .select()
    .from(paper)
    .where(and(eq(paper.classId, classId), eq(paper.userId, userId)))
    .orderBy(desc(paper.createdAt));
}

export async function libraryPapers(userId: string, orgId: string | null | undefined, opts: { q?: string; scope?: string }) {
  const mine = eq(paper.userId, userId);
  const shared = orgId ? and(eq(paper.organizationId, orgId), eq(paper.sharedWithDepartment, true)) : undefined;
  const who = opts.scope === "department" && shared ? shared : opts.scope === "mine" || !shared ? mine : or(mine, shared);
  const text = opts.q ? ilike(paper.title, `%${opts.q}%`) : undefined;
  const rows = await db
    .select({
      id: paper.id, userId: paper.userId, title: paper.title, variant: paper.variant, status: paper.status, request: paper.request,
      createdAt: paper.createdAt, totalMarks: sql<number | null>`(${paper.content} ->> 'totalMarks')::int`,
    })
    .from(paper)
    .where(text ? and(who, text) : who)
    .orderBy(desc(paper.createdAt))
    .limit(200);
  return rows.map(p => p.userId === userId ? p : { ...p,totalMarks:null,request:{...p.request,className:null,classId:null,focus:undefined} });
}

export async function getPaperFor(id: string, userId: string, orgId?: string | null) {
  const row = (await db.select().from(paper).where(eq(paper.id, id)).limit(1))[0];
  if (!row) notFound();
  const owner = row.userId === userId;
  const viaDept = Boolean(orgId && row.organizationId === orgId && row.sharedWithDepartment);
  if (!owner && !viaDept) notFound();
  if (!owner) {
    const hidden = row.hideMarkSchemeUntil && row.hideMarkSchemeUntil > new Date();
    const content = row.content ? {
      ...row.content,
      questions: row.content.questions.map(q => ({
        ...q,
        parts: q.parts.map(part => ({ ...part, originalText: undefined })),
        ...(hidden ? { markScheme: [], modelAnswer: undefined } : {}),
      })),
    } : null;
    return {paper:{...row,classId:null,content,request:{...row.request,focus:undefined,className:null,classId:null}},owner};
  }
  return { paper: row, owner };
}

export async function listTemplates(userId: string) {
  return db.select().from(template).where(eq(template.userId, userId)).orderBy(desc(template.createdAt));
}

export async function resolveTemplate(id: string | null | undefined, userId: string): Promise<TemplateStyle> {
  const own = builtInTemplate(id);
  if (own || !id) return own ?? MINIMAL;
  const row = (await db.select().from(template).where(and(eq(template.id, id), eq(template.userId, userId))).limit(1))[0];
  return row ? normaliseTemplate(row) : MINIMAL;
}

export async function getBranding(userId: string, orgId?: string | null) {
  if (orgId) {
    const d = (await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, orgId)).limit(1))[0];
    if (d?.crest || d?.schoolName) return { schoolName: d.schoolName, crest: d.crest, crestOnPapers: d.crestOnPapers, headingColour: d.headingColour };
  }
  const b = (await db.select().from(branding).where(eq(branding.userId, userId)).limit(1))[0];
  return b ? { schoolName: b.schoolName, crest: b.crest, crestOnPapers: b.crestOnPapers, headingColour: b.headingColour } : null;
}
