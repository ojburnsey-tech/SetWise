"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkAction } from "@/lib/action-input";
import { requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { buildFromBank, changeTags, forgetQuestion, saveQuestions } from "@/lib/studio/bank";
import type { StudioState } from "@/lib/studio/types";

export async function keepQuestions(paperId: string, version: string, _: StudioState, form: FormData): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([paperId, version], form);
  let count;
  try {
    count = await saveQuestions(user.id, paperId, form.getAll("question").map(Number), String(form.get("tags") || ""), version);
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library/questions");
  redirect("/library/questions?saved=" + count);
}

export async function keepQuestion(paperId: string, version: string, number: number): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([paperId, version]);
  if (!Number.isInteger(number) || number < 1) return { error: "Choose a question to save." };
  try {
    await saveQuestions(user.id, paperId, [number], "", version);
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library/questions");
  return { message: `Question ${number} is in your question bank.` };
}

export async function retagQuestion(id: string, _: StudioState, form: FormData): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([id], form);
  try {
    await changeTags(user.id, id, String(form.get("tags") || ""));
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library/questions");
  return { message: "Tags saved." };
}

export async function deleteQuestion(id: string, _: StudioState, form: FormData): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([id], form);
  try {
    await forgetQuestion(user.id, id);
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library/questions");
  return { message: "Question deleted." };
}

export async function makeFromBank(_: StudioState, form: FormData): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([], form);
  let id;
  try {
    id = await buildFromBank(user.id, {
      ids: form.getAll("item").map(String), title: String(form.get("title") || ""), minutes: Number(form.get("minutes")),
      classId: String(form.get("classId") || "") || undefined, token: String(form.get("token") || ""),
    });
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library");
  redirect("/papers/" + id);
}
