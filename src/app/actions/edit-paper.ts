"use server";

import { revalidatePath } from "next/cache";
import { getSession, requireTeacher } from "@/lib/session";
import { actionError } from "@/lib/studio/actions";
import { revisePaper, type PaperEdit } from "@/lib/studio/revise";

export async function savePaperEdit(id: string, version: string, token: string, edit: PaperEdit) {
  if (!(await getSession())) return { error: "You’ve been signed out. Sign in again in another tab, then save your changes here.", signedOut: true };
  const { user } = await requireTeacher();
  try {
    const receipt = await revisePaper(user.id, { id, version, token, edit });
    revalidatePath("/papers/" + id, "layout");
    return receipt;
  } catch (error) {
    return actionError(error);
  }
}
