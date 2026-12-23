import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bankQuestion, paper, paperReview, reviewComment } from "@/lib/db/app-schema";

export async function studioArchive(userId: string) {
  const summary = {
    id:paperReview.id, state:paperReview.state, round:paperReview.round, updatedAt:paperReview.updatedAt,
  };
  const [bank, submissions, comments, decisions] = await Promise.all([
    db.select({ id:bankQuestion.id, tags:bankQuestion.tags, snapshot:bankQuestion.snapshot, createdAt:bankQuestion.createdAt })
      .from(bankQuestion).where(eq(bankQuestion.userId,userId)),
    db.select({ ...summary, paperId:paperReview.paperId, folderId:paperReview.folderId })
      .from(paperReview).innerJoin(paper,eq(paperReview.paperId,paper.id)).where(eq(paper.userId,userId)),
    db.select().from(reviewComment).where(eq(reviewComment.userId,userId)),
    db.select(summary).from(paperReview).where(eq(paperReview.decidedBy,userId)),
  ]);
  return { bank, submissions, comments, decisions };
}
