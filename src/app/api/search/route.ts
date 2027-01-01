import { and, desc, eq, ilike, isNull, ne, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { bankQuestion, paper, profile, schoolClass, template } from "@/lib/db/app-schema";
import { around } from "@/components/ui/match";
import { printTitle, readCode, spokenCode } from "@/lib/papers/code";
import { findPrinted } from "@/lib/papers/printed";
import { foundIn, matching, searchWords } from "@/lib/queries";
import { networkOn } from "@/lib/network/flag";
import { KIND_LABEL } from "@/lib/papers/types";
import { getDepartment } from "@/lib/session";
import { BUILT_IN } from "@/lib/templates";
import { topicsMatching } from "@/lib/topic-search";

type Hit = { group: string; title: string; sub: string; href: string };

async function printedHit(code: string, userId: string): Promise<Hit | null> {
  const found = await findPrinted(code);
  if (!found) return null;
  const [row] = await db.select({ userId: paper.userId, organizationId: paper.organizationId, shared: paper.sharedWithDepartment }).from(paper).where(and(eq(paper.id, found.paperId), ne(paper.status, "deleted")));
  const dept = row && row.userId !== userId ? await getDepartment(userId) : null;
  if (!row || (row.userId !== userId && !(row.shared && dept?.org.id === row.organizationId))) return null;
  return { group: "Printed paper", title: found.content.title, sub: `Code ${spokenCode(code)}. Open the matching mark scheme`, href: `/papers/${found.paperId}/printed?code=${code}` };
}

export async function GET(req: Request) {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return Response.json([], { status: 401 });
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const words = searchWords(q);
  const code = readCode(q);
  const [papers, classes, templates, printed, questions, [mine]] = await Promise.all([
    db
      .select({ id: paper.id, title: paper.title, variant: paper.variant, request: paper.request, createdAt: paper.createdAt, found: foundIn(words) })
      .from(paper)
      .where(and(eq(paper.userId, s.user.id), ne(paper.status, "deleted"), matching(s.user.id, words)))
      .orderBy(desc(paper.createdAt))
      .limit(6),
    db
      .select()
      .from(schoolClass)
      .where(q ? and(eq(schoolClass.userId, s.user.id), isNull(schoolClass.archivedAt), ilike(schoolClass.name, like)) : and(eq(schoolClass.userId, s.user.id), isNull(schoolClass.archivedAt)))
      .limit(5),
    db.select().from(template).where(q ? and(eq(template.userId, s.user.id), ilike(template.name, like)) : eq(template.userId, s.user.id)).limit(3),
    code ? printedHit(code, s.user.id) : null,
    q ? db.select({ id: bankQuestion.id, snapshot: bankQuestion.snapshot }).from(bankQuestion)
      .where(and(eq(bankQuestion.userId, s.user.id), ...words.map((word) => sql`${bankQuestion.snapshot} #>> '{question}' ilike ${`%${word.replace(/[\\%_]/g, "\\$&")}%`}`))).orderBy(desc(bankQuestion.createdAt)).limit(3) : [],
    db.select({ subjects: profile.subjects }).from(profile).where(eq(profile.userId, s.user.id)),
  ]);
  const hits: Hit[] = [];
  if (printed) hits.push(printed);
  if (!q) hits.push({ group: "Start", title: "New paper", sub: "Quiz, class test, booklet or mock", href: "/papers/new" });
  for (const p of papers)
    hits.push({ group: "Papers", title: printTitle(p.title, p.variant), sub: words.length && p.found && !words.every((w) => p.title.toLowerCase().includes(w.toLowerCase())) ? `Question ${p.found.number}: ${around(p.found.text, words, 80)}` : [p.request.className, KIND_LABEL[p.request.kind], `${p.request.marks} marks`].filter(Boolean).join(" · "), href: `/papers/${p.id}${words.length && p.found ? `#question-${p.found.number}` : ""}` });
  for (const hit of topicsMatching(words, mine?.subjects ?? [])) hits.push({ group: "Make a paper", title: hit.topic, sub: `${hit.level} ${hit.subjectName}, ${hit.unitCode}`, href: hit.href });
  for (const item of questions) hits.push({ group: "Question bank", title: around(item.snapshot.question.parts.map((part) => part.text).join(" "), words, 80), sub: item.snapshot.unitLabel, href: `/library/questions?q=${encodeURIComponent(q)}` });
  for (const c of classes) hits.push({ group: "Classes", title: c.name, sub: `${c.level} · ${c.topicsCovered.length} topics covered`, href: `/classes/${c.id}` });
  for (const t of BUILT_IN.filter((t) => t.name.toLowerCase().includes(q.toLowerCase())).slice(0, q ? undefined : 1)) hits.push({ group: "Templates", title: t.name, sub: "Built in", href: "/templates" });
  for (const t of templates) hits.push({ group: "Templates", title: t.name, sub: "Yours", href: "/templates" });
  const pages: [string, string, string][] = [
    ...(q ? [["New paper", "Quiz, class test, booklet or mock", "/papers/new"], ["10-minute quiz", "Ready to use now, and free", "/library/starter"]] as [string, string, string][] : []),
    ["Credit history", "Where your credits went", "/plans/credits"],
    ["Recently deleted", "Papers you can still get back", "/library/deleted"],
    ["Your data", "Download or delete your account", "/settings/data"],
    ["On your phone", "Home screen app and notifications", "/phone"],
    ["Plans and credits", "Upgrade, cancel or see your allowance", "/plans"],
    ["Department", "Colleagues, invites and credits", "/department"],
    ...(networkOn() ? [["Teachers", "People you share with at other schools", "/teachers"] as [string, string, string]] : []),
    ["New school year", "Move classes up a year", "/classes/new-year"],
  ];
  for (const [t, sub, href] of pages) if (!q || t.toLowerCase().includes(q.toLowerCase())) hits.push({ group: "Go to", title: t, sub, href });
  return Response.json(hits, { headers: { "cache-control": "no-store" } });
}
