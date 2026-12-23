"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAction } from "@/lib/action-input";
import { requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { createFolder, reviewAction, submitForReview, withdrawReview } from "@/lib/studio/reviews";
import type { StudioState } from "@/lib/studio/types";

async function teacher() {
  const { user, dept } = await requireTeacher();
  if (!dept) redirect("/department");
  return { userId:user.id, organizationId:dept.org.id };
}

function refresh(paperId?: string) {
  revalidatePath("/department", "layout");
  if (paperId) {
    revalidatePath("/papers/" + paperId, "layout");
    revalidatePath("/library");
  }
}

export async function addFolder(_: StudioState, form: FormData): Promise<StudioState> {
  const actor = await teacher();
  checkAction([], form);
  let id: string;
  try {
    id = await createFolder(actor,{ name:String(form.get("name") ?? ""), token:String(form.get("token")) });
  } catch (e) {
    return actionError(e);
  }
  refresh();
  redirect("/department/folders?folder=" + id);
}

export async function sendReview(id: string, version: string, _: StudioState, form: FormData): Promise<StudioState> {
  const actor = await teacher();
  checkAction([id,version], form);
  let review: string;
  try {
    review = await submitForReview(actor,{ paperId:id, version, folderId:String(form.get("folder")), token:String(form.get("token")) });
  } catch (e) {
    return actionError(e);
  }
  refresh(id);
  redirect("/department/reviews/" + review);
}

export async function recordReview(id: string, version: string, round: number, audience:"review" | "team", _: StudioState, form: FormData): Promise<StudioState> {
  const actor = await teacher();
  checkAction([id,version], form);
  const action = form.get("action");
  if (action !== "comment" && action !== "approve" && action !== "changes") return { error:"Choose a review action." };
  try {
    await reviewAction(actor,{
      reviewId:id, round, version, audience, token:String(form.get("token")), action,
      question:form.get("question") ? Number(form.get("question")) : undefined, text:String(form.get("text") ?? ""),
    });
  } catch (e) {
    return actionError(e);
  }
  refresh();
  revalidatePath("/department/reviews/" + id);
  redirect("/department/reviews/" + id + "?saved=" + action);
}

export async function takeBack(id: string, reviewId: string, _: StudioState, form: FormData): Promise<StudioState> {
  const { user } = await requireTeacher();
  checkAction([id,reviewId],form);
  try {
    await withdrawReview({ userId:user.id },id,reviewId);
  } catch (e) {
    return actionError(e);
  }
  refresh(id);
  redirect("/papers/" + id + "/review?withdrawn=1");
}
