"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import type { PaperContent, PaperKind } from "@/lib/papers/types";
import { getPaperFor } from "@/lib/queries";
import { bankList } from "@/lib/studio/bank";
import { getSession, requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { digest } from "@/lib/studio/papers";
import { editorVersion, revisePaper, type PaperEdit } from "@/lib/studio/revise";

export type PaperNow = { version: string; contentVersion: string; content: PaperContent; kind: PaperKind };

const SIGNED_OUT = { error: "You’ve been signed out. Sign in again in another tab. Your changes will save when you come back.", why: "signedOut" as const, signedOut: true };

async function paperNow(id: string, userId: string): Promise<PaperNow | null> {
  const [row] = await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, userId), eq(paper.status, "ready")));
  if (!row?.content) return null;
  return { version: editorVersion(row), contentVersion: digest(row.content), content: { ...row.content, title: row.title }, kind: row.request.kind };
}

export async function savePaperEdit(id: string, version: string, token: string, edit: PaperEdit, join = false) {
  if (!(await getSession())) return SIGNED_OUT;
  const { user } = await requireTeacher();
  try {
    const { previous, saved } = await revisePaper(user.id, { id, version, token, edit, ...(join ? { join } : {}) });
    const now = await paperNow(id, user.id);
    revalidatePath("/papers/" + id, "layout");
    return now ? { ...now, previous, saved } : { error: "This paper isn’t available any more.", why: "refused" as const };
  } catch (error) {
    return actionError(error);
  }
}

export async function latestPaper(id: string) {
  if (!(await getSession())) return SIGNED_OUT;
  const { user } = await requireTeacher();
  return (await paperNow(id, user.id)) ?? { error: "This paper isn’t available any more.", why: "refused" as const };
}

export async function questionsForPaper(id: string) {
  const { user } = await requireTeacher();
  const { paper } = await getPaperFor(id, user.id);
  return bankList(user.id, paper.request);
}
