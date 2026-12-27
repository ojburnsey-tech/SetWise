"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import * as z from "zod/v4";
import { checkAction } from "@/lib/action-input";
import { db } from "@/lib/db";
import { paper, paperVersion, schoolClass } from "@/lib/db/app-schema";
import { deleteForGood, inBin, putInBin, takeFromBin } from "@/lib/papers/bin";
import { printTitle } from "@/lib/papers/code";
import { requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { StudioError, writeOnce } from "@/lib/studio/papers";

export type FileResult = { ok: true; id?: string } | { error: string };

const GONE = "That paper isn't here any more.";

function refresh() {
  revalidatePath("/library");
  revalidatePath("/dashboard");
}

export async function binPaper(id: string): Promise<FileResult> {
  checkAction([id]);
  const { user } = await requireTeacher();
  const [row] = await db.select({ id: paper.id, userId: paper.userId, status: paper.status }).from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id)));
  if (row?.status === "queued" || row?.status === "generating") return { error: "This paper is still being written. You can delete it when it's finished." };
  if (!row || row.status === "deleted" || !await putInBin(row)) return { error: GONE };
  refresh();
  return { ok: true };
}

export async function restorePaper(id: string): Promise<FileResult> {
  checkAction([id]);
  const { user } = await requireTeacher();
  if (!await takeFromBin(user.id, id)) return { error: GONE };
  refresh();
  return { ok: true, id };
}

export async function deleteNow(id: string): Promise<FileResult> {
  checkAction([id]);
  const { user } = await requireTeacher();
  if (!await deleteForGood(user.id, [id])) return { error: GONE };
  return { ok: true };
}

export async function deleteAllNow(): Promise<FileResult> {
  const { user } = await requireTeacher();
  await deleteForGood(user.id, (await inBin(user.id)).map((row) => row.id));
  return { ok: true };
}

const copyTitle = (title: string) => {
  const [, name, count] = title.match(/^(.*?) copy(?: (\d+))?$/) ?? [];
  return name === undefined ? `${title.slice(0, 115)} copy` : `${name.slice(0, 110)} copy ${Number(count ?? 1) + 1}`;
};

export async function duplicatePaper(id: string, token: string): Promise<FileResult> {
  checkAction([id]);
  const { user } = await requireTeacher();
  if (!z.uuid().safeParse(token).success) return { error: GONE };
  try {
    const made = await writeOnce(user.id, token, ["duplicate", id], async (tx) => {
      const [row] = await tx.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id), eq(paper.status, "ready"))).for("share");
      if (!row?.content) throw new StudioError(GONE);
      const [group] = row.classId ? await tx.select({ id: schoolClass.id }).from(schoolClass).where(and(eq(schoolClass.id, row.classId), eq(schoolClass.userId, user.id))) : [];
      const title = copyTitle(printTitle(row.title, row.variant));
      const content = { ...row.content, title };
      const [copy] = await tx.insert(paper).values({
        userId: user.id, classId: group?.id ?? null, title, kind: row.kind, status: "ready", request: row.request, content,
        templateId: row.templateId, demo: row.demo, originShareId: row.originShareId,
      }).returning({ id: paper.id });
      await tx.insert(paperVersion).values({ paperId: copy.id, label: `Copied from ${printTitle(row.title, row.variant)}`.slice(0, 160), content, byUser: true });
      return copy.id;
    });
    refresh();
    return { ok: true, id: made };
  } catch (error) {
    return actionError(error);
  }
}

export async function retitlePaper(id: string, title: string): Promise<FileResult> {
  checkAction([id]);
  const { user } = await requireTeacher();
  const name = z.string().trim().min(1).max(120).safeParse(title);
  if (!name.success) return { error: "Give the paper a title of up to 120 characters." };
  const done = await db.update(paper).set({ title: name.data }).where(and(eq(paper.id, id), eq(paper.userId, user.id), eq(paper.status, "ready"))).returning({ id: paper.id });
  if (!done.length) return { error: GONE };
  refresh();
  revalidatePath(`/papers/${id}`);
  return { ok: true };
}
