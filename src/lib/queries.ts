import "server-only";
import { and, desc, eq, inArray, isNotNull, isNull, lt, lte, ne, or, sql } from "drizzle-orm";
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

const kept = ne(paper.status, "deleted");

export async function homePapers(userId: string, classIds: string[], each: number) {
  const place = classIds.length ? or(isNull(paper.classId), inArray(paper.classId, classIds)) : isNull(paper.classId);
  const recent = db
    .select({ id: paper.id, place: sql<number>`row_number() over (partition by ${paper.classId} order by ${paper.createdAt} desc, ${paper.id})`.as("place") })
    .from(paper)
    .where(and(eq(paper.userId, userId), kept, place))
    .as("recent");
  return db
    .select({
      id: paper.id, classId: paper.classId, title: paper.title, status: paper.status, request: paper.request,
      createdAt: paper.createdAt, variant: paper.variant, templateId: paper.templateId, preview: pagePreview,
    })
    .from(paper)
    .innerJoin(recent, and(eq(paper.id, recent.id), lte(recent.place, each)))
    .orderBy(desc(paper.createdAt), paper.id);
}

export async function hasPapers(userId: string) {
  const rows = await db.select({ id: paper.id }).from(paper).where(and(eq(paper.userId, userId), kept)).limit(1);
  return rows.length > 0;
}

export async function papersForClass(classId: string, userId: string) {
  return db
    .select()
    .from(paper)
    .where(and(eq(paper.classId, classId), eq(paper.userId, userId), kept))
    .orderBy(desc(paper.createdAt));
}

export const PAGE = 48;

const questionWords = sql`(select string_agg(w #>> '{}', ' ') from (
  select jsonb_path_query(${paper.content}, '$.questions[*].stem') w
  union all select jsonb_path_query(${paper.content}, '$.questions[*].parts[*].text')
  union all select jsonb_path_query(${paper.content}, '$.questions[*].topic')
  union all select jsonb_path_query(${paper.content}, '$.questions[*].parts[*].topic')
  union all select jsonb_path_query(${paper.content}, '$.caseStudies[*].title')
  union all select jsonb_path_query(${paper.content}, '$.caseStudies[*].body[*]')
) words)`;

export function searchWords(q: string | undefined) {
  return (q ?? "").trim().slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 6);
}

const like = (word: string) => `%${word.replace(/[\\%_]/g, "\\$&")}%`;

export function matching(userId: string, words: string[]) {
  if (!words.length) return undefined;
  const text = sql`concat_ws(' ', ${paper.title}, case when ${paper.variant} <> 'A' then 'Version ' || ${paper.variant} end, case when ${paper.userId} = ${userId} then ${paper.request} ->> 'className' end, ${questionWords})`;
  return and(...words.map((word) => sql`${text} ilike ${like(word)}`));
}

export type Found = { number: number; text: string } | null;

export function foundIn(words: string[]) {
  if (!words.length) return sql<Found>`null`;
  const all = sql.join(words.map((word) => sql`t.asked ilike ${like(word)}`), sql` and `);
  return sql<Found>`(select jsonb_build_object('number', t.number, 'text', t.asked) from (
    select q -> 'number' as number, concat_ws(' ', q ->> 'stem', (select string_agg(p ->> 'text', ' ') from jsonb_array_elements(q -> 'parts') p)) as asked, i
    from jsonb_array_elements(${paper.content} -> 'questions') with ordinality x(q, i)
  ) t where ${all} order by t.i limit 1)`;
}

export type LibraryView = { q?: string; scope?: string; classId?: string | null; after?: string | null };

export async function libraryPapers(userId: string, orgId: string | null | undefined, view: LibraryView, size = PAGE) {
  const mine = eq(paper.userId, userId);
  const shared = orgId ? and(eq(paper.organizationId, orgId), eq(paper.sharedWithDepartment, true)) : undefined;
  const who = view.scope === "department" && shared ? shared : view.scope === "mine" || !shared ? mine : or(mine, shared);
  const words = searchWords(view.q);
  const [at, last] = /^\d{1,17}~[\w-]{1,64}$/.test(view.after ?? "") ? view.after!.split("~") : [];
  const stamp = sql<string>`(extract(epoch from ${paper.createdAt}) * 1000000)::bigint`;
  const older = at ? or(sql`${stamp} < ${at}::bigint`, and(sql`${stamp} = ${at}::bigint`, lt(paper.id, last))) : undefined;
  const rows = await db
    .select({
      id: paper.id, userId: paper.userId, title: paper.title, variant: paper.variant, status: paper.status, request: paper.request,
      createdAt: paper.createdAt, classId: paper.classId, templateId: paper.templateId, preview: pagePreview, found: foundIn(words), stamp,
    })
    .from(paper)
    .where(and(who, kept, view.classId ? and(mine, eq(paper.classId, view.classId)) : undefined, matching(userId, words), older))
    .orderBy(desc(paper.createdAt), desc(paper.id))
    .limit(size + 1);
  const shown = rows.slice(0, size);
  const end = shown.at(-1);
  return {
    papers: shown.map(p => p.userId === userId ? p : { ...p,classId:null,request:{...p.request,className:null,classId:null,focus:undefined} }),
    next: rows.length > size && end ? `${end.stamp}~${end.id}` : null,
  };
}

export async function classesWithPapers(userId: string) {
  const rows = await db.selectDistinct({ id: paper.classId }).from(paper).where(and(eq(paper.userId, userId), kept, isNotNull(paper.classId)));
  return new Set(rows.map((row) => row.id!));
}

export async function getPaperFor(id: string, userId: string, orgId?: string | null) {
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), kept)).limit(1))[0];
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
