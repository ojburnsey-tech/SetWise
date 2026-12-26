import "server-only";
import { and, desc, eq, ilike, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { branding, departmentSettings, paper, schoolClass, template } from "@/lib/db/app-schema";
import type { PagePreview } from "@/lib/papers/types";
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

const pagePreview = sql<PagePreview | null>`case when ${paper.content} is null then null else jsonb_build_object(
  'intro', left(${paper.content} #>> '{caseStudies,0,body,0}', 240),
  'marks', ${paper.content} -> 'totalMarks',
  'minutes', ${paper.content} -> 'minutes',
  'questions', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'number', q -> 'number',
      'text', left(coalesce(nullif(q ->> 'stem', ''), q #>> '{parts,0,text}', ''), 110),
      'marks', (select coalesce(sum((p ->> 'marks')::int), 0) from jsonb_array_elements(q -> 'parts') p)
    ) order by i), '[]'::jsonb)
    from jsonb_array_elements(${paper.content} -> 'questions') with ordinality t(q, i) where i <= 4
  )
) end`;

export async function homePapers(userId: string, classIds: string[]) {
  return db
    .select({
      id: paper.id, classId: paper.classId, title: paper.title, status: paper.status, request: paper.request,
      createdAt: paper.createdAt, variant: paper.variant, templateId: paper.templateId, preview: pagePreview,
    })
    .from(paper)
    .where(and(eq(paper.userId, userId), classIds.length ? or(isNull(paper.classId), inArray(paper.classId, classIds)) : isNull(paper.classId)))
    .orderBy(desc(paper.createdAt))
    .limit(150);
}

export async function hasPapers(userId: string) {
  const rows = await db.select({ id: paper.id }).from(paper).where(eq(paper.userId, userId)).limit(1);
  return rows.length > 0;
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
      createdAt: paper.createdAt, classId: paper.classId, templateId: paper.templateId, preview: pagePreview,
    })
    .from(paper)
    .where(text ? and(who, text) : who)
    .orderBy(desc(paper.createdAt))
    .limit(200);
  return rows.map(p => p.userId === userId ? p : { ...p,classId:null,request:{...p.request,className:null,classId:null,focus:undefined} });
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
