"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAction } from "@/lib/action-input";
import { requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { changeDifficulty, changeQuestion, swapSaved } from "@/lib/studio/change";
import type { StudioState } from "@/lib/studio/types";

export async function submitChange(id: string, version: string, _: StudioState, form: FormData): Promise<StudioState> {
  const { user, dept } = await requireTeacher();
  checkAction([id, version], form);
  const org = dept?.org.id ?? null;
  const input = { id, version, token: String(form.get("token")), number: Number(form.get("number")) };
  const way = form.get("way");
  try {
    if (way === "bank") await swapSaved(user.id, { ...input, saved: String(form.get("saved")) });
    else if (way === "rewrite") await changeQuestion(user.id, org, { ...input, topic: String(form.get("topic")), marks: Number(form.get("marks")) });
    else if (way === "easier" || way === "harder") await changeDifficulty(user.id, org, { ...input, way });
    else return { error: "Choose how to change the question." };
  } catch (e) {
    return actionError(e);
  }
  revalidatePath("/library");
  revalidatePath("/papers/" + id, "layout");
  redirect("/papers/" + id);
}
