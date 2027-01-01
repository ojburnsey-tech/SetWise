import "server-only";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { getSubject } from "@/lib/curriculum";
import { unitCode } from "@/lib/curriculum/levels";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { printTitle } from "@/lib/papers/code";
import { KIND_LABEL, type PaperContent } from "@/lib/papers/types";
import { getBranding } from "@/lib/queries";
import { getDepartment } from "@/lib/session";
import { digest } from "@/lib/studio/papers";
import { POCKET_BYTES, POCKET_PAPERS, type Pocket, type PocketPaper } from "./types";

function light(content: PaperContent, title: string): PaperContent {
  return {
    ...content,
    title,
    questions: content.questions.map((question) => ({
      ...question,
      check: undefined,
      parts: question.parts.map((part) => ({ ...part, originalText: undefined })),
    })),
  };
}

export async function pocketFor(userId: string): Promise<Pocket> {
  const rows = await db
    .select({ id: paper.id, title: paper.title, variant: paper.variant, request: paper.request, content: paper.content, createdAt: paper.createdAt })
    .from(paper)
    .where(and(eq(paper.userId, userId), eq(paper.status, "ready"), isNotNull(paper.content)))
    .orderBy(desc(paper.createdAt), desc(paper.id))
    .limit(POCKET_PAPERS);
  const papers: PocketPaper[] = [];
  let room = POCKET_BYTES;
  for (const row of rows) {
    const title = printTitle(row.title, row.variant);
    const entry = {
      id: row.id,
      title,
      detail: [row.request.className, KIND_LABEL[row.request.kind], unitCode(row.request.unit)].filter(Boolean).join(" · "),
      levelLabel: [row.request.level, getSubject(row.request.subject)?.name].filter(Boolean).join(" "),
      createdAt: row.createdAt.toISOString(),
      content: light(row.content!, title),
    };
    room -= JSON.stringify(entry).length;
    if (room < 0) break;
    papers.push(entry);
  }
  const branding = await getBranding(userId, (await getDepartment(userId))?.org.id);
  return { version: digest([userId, branding, papers]), userId, savedAt: new Date().toISOString(), branding, papers };
}
